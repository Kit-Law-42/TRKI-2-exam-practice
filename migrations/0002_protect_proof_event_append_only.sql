-- Remove the implicit rowid conflict target without changing the logical key.
CREATE TABLE proof_event_next (
    learner_id TEXT NOT NULL,
    id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (learner_id, id)
) WITHOUT ROWID;

INSERT INTO proof_event_next (learner_id, id, created_at)
SELECT learner_id, id, created_at FROM proof_event;

DROP TABLE proof_event;
ALTER TABLE proof_event_next RENAME TO proof_event;

CREATE INDEX proof_event_history ON proof_event (learner_id, created_at, id);

-- Reject collisions before REPLACE can delete a row with recursive triggers off.
CREATE TRIGGER proof_event_no_replace
BEFORE INSERT ON proof_event
WHEN EXISTS (
    SELECT 1 FROM proof_event WHERE learner_id = NEW.learner_id AND id = NEW.id
)
BEGIN
    SELECT RAISE(ABORT, 'proof_event is append-only');
END;

CREATE TRIGGER proof_event_no_update
BEFORE UPDATE ON proof_event
BEGIN
    SELECT RAISE(ABORT, 'proof_event is append-only');
END;

CREATE TRIGGER proof_event_no_delete
BEFORE DELETE ON proof_event
BEGIN
    SELECT RAISE(ABORT, 'proof_event is append-only');
END;
