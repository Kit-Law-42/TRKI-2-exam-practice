CREATE TABLE proof_event (
    learner_id TEXT NOT NULL,
    id TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY (learner_id, id)
);

CREATE INDEX proof_event_history ON proof_event (learner_id, created_at, id);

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
