package com.sgt.quickcourt.repository;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public class PasswordResetRepository {
    @Autowired
    JdbcClient jdbcClient;

    // Replaces the user's old code. Returns 0 if they already asked in the last minute.
    public int saveCode(long userId, String codeHash) {
        return jdbcClient.sql("""
            INSERT INTO password_reset_codes (user_id, code_hash, expires_at)
            VALUES (:userId, :codeHash, now() + interval '10 minutes')
            ON CONFLICT (user_id) DO UPDATE
            SET code_hash = excluded.code_hash, expires_at = excluded.expires_at, attempts = 0, created_at = now()
            WHERE password_reset_codes.created_at < now() - interval '1 minute'
            """)
                .param("userId", userId)
                .param("codeHash", codeHash)
                .update();
    }

    // Counts the try first, so parallel guesses can't get past the limit of 5
    public Optional<String> useAttempt(long userId) {
        return jdbcClient.sql("""
            UPDATE password_reset_codes SET attempts = attempts + 1
            WHERE user_id = :userId AND expires_at > now() AND attempts < 5
            RETURNING code_hash
            """)
                .param("userId", userId)
                .query(String.class)
                .optional();
    }

    public int deleteCode(long userId, String codeHash) {
        return jdbcClient.sql("DELETE FROM password_reset_codes WHERE user_id = :userId AND code_hash = :codeHash")
                .param("userId", userId)
                .param("codeHash", codeHash)
                .update();
    }
}
