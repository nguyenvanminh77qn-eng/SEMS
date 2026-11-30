package com.sems.repository.authRepository;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.sems.entity.User;

public interface UserRepository extends JpaRepository<User, Integer> {

    Optional<User> findByEmailIgnoreCase(String email);

    boolean existsByEmailIgnoreCase(String email);

    boolean existsByPhone(String phone);

    Optional<User> findByPhone(String phone);
}
