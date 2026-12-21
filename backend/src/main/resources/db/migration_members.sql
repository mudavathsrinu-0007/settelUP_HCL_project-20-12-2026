-- Non-destructive migration: Separate authentication users from expense participants (members)
-- Tested on settleup_test_db before applying to settleup_db.

-- 1. Create members table
CREATE TABLE IF NOT EXISTS members (
    id BIGINT NOT NULL AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(254) NOT NULL,
    user_id BIGINT NULL,
    registered_by BIGINT NULL,
    created_at DATETIME(6) NOT NULL,
    PRIMARY KEY (id),
    UNIQUE KEY uk_members_email (email),
    UNIQUE KEY uk_members_user_id (user_id),
    CONSTRAINT fk_members_user FOREIGN KEY (user_id) REFERENCES users (id),
    CONSTRAINT fk_members_registered_by FOREIGN KEY (registered_by) REFERENCES users (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

-- 2. Backfill one linked Member per existing User
INSERT INTO members (name, email, user_id, registered_by, created_at)
SELECT u.name, LOWER(TRIM(u.email)), u.id, u.id, u.created_at
FROM users u
WHERE NOT EXISTS (
    SELECT 1 FROM members m WHERE m.user_id = u.id
);

-- 3. Add new member-based columns (nullable during backfill)
ALTER TABLE group_members ADD COLUMN member_id BIGINT NULL;
ALTER TABLE expenses ADD COLUMN paid_by_member_id BIGINT NULL;
ALTER TABLE expense_splits ADD COLUMN member_id BIGINT NULL;
ALTER TABLE settlements
    ADD COLUMN paid_by_member_id BIGINT NULL,
    ADD COLUMN paid_to_member_id BIGINT NULL,
    ADD COLUMN recorded_by_user_id BIGINT NULL;

-- 4. Backfill new columns from existing user references
UPDATE group_members gm
JOIN members m ON m.user_id = gm.user_id
SET gm.member_id = m.id;

UPDATE expenses e
JOIN members m ON m.user_id = e.paid_by
SET e.paid_by_member_id = m.id;

UPDATE expense_splits es
JOIN members m ON m.user_id = es.user_id
SET es.member_id = m.id;

UPDATE settlements s
JOIN members mb ON mb.user_id = s.paid_by
JOIN members mt ON mt.user_id = s.paid_to
SET s.paid_by_member_id = mb.id,
    s.paid_to_member_id = mt.id,
    s.recorded_by_user_id = s.paid_by;

-- 5. Enforce NOT NULL and new foreign keys / unique constraints
ALTER TABLE group_members
    MODIFY COLUMN member_id BIGINT NOT NULL,
    DROP FOREIGN KEY FKnr9qg33qt2ovmv29g4vc3gtdx,
    DROP INDEX uk_group_member,
    DROP INDEX FKnr9qg33qt2ovmv29g4vc3gtdx,
    DROP COLUMN user_id,
    ADD UNIQUE KEY uk_group_member (group_id, member_id),
    ADD CONSTRAINT fk_group_members_member FOREIGN KEY (member_id) REFERENCES members (id);

ALTER TABLE expenses
    MODIFY COLUMN paid_by_member_id BIGINT NOT NULL,
    DROP FOREIGN KEY FKiwqbj8x69qhvj7a41f5r3xy10,
    DROP INDEX FKiwqbj8x69qhvj7a41f5r3xy10,
    DROP COLUMN paid_by,
    ADD CONSTRAINT fk_expenses_paid_by_member FOREIGN KEY (paid_by_member_id) REFERENCES members (id);

ALTER TABLE expense_splits
    MODIFY COLUMN member_id BIGINT NOT NULL,
    DROP FOREIGN KEY FKnikv7drxxkj9x862du3r4ruam,
    DROP INDEX uk_expense_user,
    DROP INDEX FKnikv7drxxkj9x862du3r4ruam,
    DROP COLUMN user_id,
    ADD UNIQUE KEY uk_expense_member (expense_id, member_id),
    ADD CONSTRAINT fk_expense_splits_member FOREIGN KEY (member_id) REFERENCES members (id);

ALTER TABLE settlements
    MODIFY COLUMN paid_by_member_id BIGINT NOT NULL,
    MODIFY COLUMN paid_to_member_id BIGINT NOT NULL,
    MODIFY COLUMN recorded_by_user_id BIGINT NOT NULL,
    DROP FOREIGN KEY FKauhpy2xtr3d3edt1tmvgd4x53,
    DROP FOREIGN KEY FKn3aps2chck2bmuqlyf8su1epg,
    DROP INDEX FKauhpy2xtr3d3edt1tmvgd4x53,
    DROP INDEX FKn3aps2chck2bmuqlyf8su1epg,
    DROP COLUMN paid_by,
    DROP COLUMN paid_to,
    ADD CONSTRAINT fk_settlements_paid_by_member FOREIGN KEY (paid_by_member_id) REFERENCES members (id),
    ADD CONSTRAINT fk_settlements_paid_to_member FOREIGN KEY (paid_to_member_id) REFERENCES members (id),
    ADD CONSTRAINT fk_settlements_recorded_by_user FOREIGN KEY (recorded_by_user_id) REFERENCES users (id);
