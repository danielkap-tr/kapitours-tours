-- Add notification_sent column to track which registrations have been notified
ALTER TABLE registrations ADD COLUMN notification_sent BOOLEAN DEFAULT FALSE;

-- Create an index for faster queries
CREATE INDEX idx_registrations_notification_sent ON registrations(notification_sent, created_at);
