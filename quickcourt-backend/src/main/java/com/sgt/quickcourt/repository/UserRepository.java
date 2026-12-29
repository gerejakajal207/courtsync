package com.sgt.quickcourt.repository;

import com.sgt.quickcourt.dto.ProfileDTO;
import com.sgt.quickcourt.dto.SignupRequestDTO;
import com.sgt.quickcourt.model.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.sql.Types;
import java.util.Optional;

@Repository
public class UserRepository {
    @Autowired
    JdbcClient jdbcClient;

    public Long findUserIdByEmail(String email) {
        return jdbcClient.sql("SELECT user_id FROM users WHERE email = :email AND active_yn = 1")
                .param("email", email)
                .query(Long.class)
                .single();
    }

    public Optional<User> findByEmail(String email) {
        String sql = """
            SELECT user_id, full_name, email, phone, password_hash, role, status
            FROM users
            WHERE email = lower(:email) AND active_yn = 1
            """;
        return jdbcClient.sql(sql)
                .param("email", email)
                .query(User.class)
                .optional();
    }

    public Long insertUser(SignupRequestDTO body, String passwordHash) {
        String businessName = body.getRole().equals("owner") ? body.getBusinessName().trim() : null;
        String sql = """
            INSERT INTO users (full_name, email, phone, password_hash, role, business_name)
            VALUES (:fullName, lower(:email), :phone, :passwordHash, :role, :businessName)
            RETURNING user_id
            """;
        return jdbcClient.sql(sql)
                .param("fullName", body.getFullName().trim())
                .param("email", body.getEmail().trim())
                .param("phone", body.getPhone())
                .param("passwordHash", passwordHash)
                .param("role", body.getRole())
                .param("businessName", businessName, Types.VARCHAR)
                .query(Long.class)
                .single();
    }

    public ProfileDTO findProfile(String email) {
        return jdbcClient.sql("""
            SELECT full_name, email, phone, role, business_name
            FROM users WHERE email = :email AND active_yn = 1
            """)
                .param("email", email)
                .query(ProfileDTO.class)
                .single();
    }

    // Only owners have a business name, so for others it is left alone
    public void updateProfile(String email, String fullName, String phone, String businessName) {
        jdbcClient.sql("""
            UPDATE users SET full_name = :fullName, phone = :phone,
                   business_name = CASE WHEN role = 'owner' THEN :businessName ELSE business_name END
            WHERE email = :email AND active_yn = 1
            """)
                .param("fullName", fullName)
                .param("phone", phone)
                .param("businessName", businessName, Types.VARCHAR)
                .param("email", email)
                .update();
    }

    public void updatePassword(long userId, String passwordHash) {
        jdbcClient.sql("UPDATE users SET password_hash = :passwordHash WHERE user_id = :userId")
                .param("passwordHash", passwordHash)
                .param("userId", userId)
                .update();
    }
}
