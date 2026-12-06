package com.sems.security;

import java.io.IOException;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sems.common.response.ApiResponse;
import com.sems.entity.UserStatus;
import com.sems.repository.authRepository.UserRepository;

import io.jsonwebtoken.JwtException;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

/**
 * Đọc header "Authorization: Bearer <token>", kiểm tra trạng thái tài khoản rồi gắn tài khoản hợp lệ
 * vào Security Context. Token sai/hết hạn thì để Spring Security trả 401 nếu endpoint yêu cầu đăng nhập.
 */
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private static final String PREFIX = "Bearer ";
    private static final String LOCKED_MESSAGE =
            "Tài khoản của bạn đã bị khóa bởi quản trị viên. Vui lòng đăng nhập lại.";

    private final JwtService jwtService;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public JwtAuthenticationFilter(JwtService jwtService, UserRepository userRepository, ObjectMapper objectMapper) {
        this.jwtService = jwtService;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader("Authorization");
        if (header != null && header.startsWith(PREFIX)) {
            AuthenticatedUser user;
            try {
                user = jwtService.parse(header.substring(PREFIX.length()).trim());
            } catch (JwtException | IllegalArgumentException e) {
                SecurityContextHolder.clearContext();
                chain.doFilter(request, response);
                return;
            }

            var account = userRepository.findById(user.id());
            if (account.isPresent() && UserStatus.LOCKED.equals(account.get().getStatus())) {
                SecurityContextHolder.clearContext();
                response.setStatus(HttpStatus.LOCKED.value());
                response.setContentType(MediaType.APPLICATION_JSON_VALUE);
                response.setCharacterEncoding("UTF-8");
                response.getWriter().write(objectMapper.writeValueAsString(
                        ApiResponse.error(HttpStatus.LOCKED.value(), LOCKED_MESSAGE,
                                Map.of("errorCode", "ACCOUNT_LOCKED"))));
                return;
            }
            if (account.isPresent()) {
                UsernamePasswordAuthenticationToken auth =
                        new UsernamePasswordAuthenticationToken(user, null, user.authorities());
                auth.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
                SecurityContextHolder.getContext().setAuthentication(auth);
            } else {
                SecurityContextHolder.clearContext();
            }
        }
        chain.doFilter(request, response);
    }
}
