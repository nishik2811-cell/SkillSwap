-- "₹ Request payment" in chat: a private paid item with no class time or room. Paid => completed at once (mentor's money is available).
ALTER TABLE learning_sessions ADD COLUMN payment_request BOOLEAN NOT NULL DEFAULT FALSE;
