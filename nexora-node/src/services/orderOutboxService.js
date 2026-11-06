import { randomUUID } from 'node:crypto';
import { pool } from '../config/database.js';

export function startOrderOutboxPublisher(io) {
  let running = false;

  const publishPending = async () => {
    if (running) return;
    running = true;
    try {
      const [events] = await pool.query(
        `SELECT id
         FROM order_outbox
         WHERE published_at IS NULL
           AND (locked_until IS NULL OR locked_until < UTC_TIMESTAMP())
         ORDER BY id
         LIMIT 25`
      );

      for (const event of events) {
        const lockToken = randomUUID();
        const [claim] = await pool.execute(
          `UPDATE order_outbox
           SET lock_token = ?, locked_until = DATE_ADD(UTC_TIMESTAMP(), INTERVAL 30 SECOND),
               attempts = attempts + 1
           WHERE id = ? AND published_at IS NULL
             AND (locked_until IS NULL OR locked_until < UTC_TIMESTAMP())`,
          [lockToken, event.id]
        );
        if (claim.affectedRows !== 1) continue;

        try {
          const [[record]] = await pool.execute(
            `SELECT order_id, event_name, payload FROM order_outbox WHERE id = ?`,
            [event.id]
          );
          const payload = typeof record.payload === 'string'
            ? JSON.parse(record.payload)
            : record.payload;
          const notification = { ...payload, eventId: event.id };

          io.to(`customer:${payload.userId}`).emit(record.event_name, notification);
          io.to('admins').emit(record.event_name, notification);

          await pool.execute(
            `UPDATE order_outbox
             SET published_at = UTC_TIMESTAMP(), lock_token = NULL, locked_until = NULL
             WHERE id = ? AND lock_token = ?`,
            [event.id, lockToken]
          );
        } catch (error) {
          await pool.execute(
            `UPDATE order_outbox
             SET lock_token = NULL, locked_until = NULL
             WHERE id = ? AND lock_token = ?`,
            [event.id, lockToken]
          );
          console.error(`Failed to publish order outbox event ${event.id}:`, error);
        }
      }
    } catch (error) {
      console.error('Order outbox polling failed:', error);
    } finally {
      running = false;
    }
  };

  const timer = setInterval(publishPending, 1500);
  void publishPending();
  return () => clearInterval(timer);
}
