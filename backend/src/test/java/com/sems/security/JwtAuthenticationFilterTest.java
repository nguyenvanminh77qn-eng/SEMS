package com.sems.security;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

import java.util.List;
import java.util.Optional;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.mock.web.MockHttpServletRequest;
import org.springframework.mock.web.MockHttpServletResponse;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.sems.entity.User;
import com.sems.entity.UserStatus;
import com.sems.repository.authRepository.UserRepository;

import jakarta.servlet.FilterChain;

@ExtendWith(MockitoExtension.class)
class JwtAuthenticationFilterTest {

    @Mock private JwtService jwtService;
    @Mock private UserRepository userRepository;

    @Test
    void lockedUserGetsSpecificResponseWithoutReachingController() throws Exception {
        User user = new User();
        user.setStatus(UserStatus.LOCKED);
        when(jwtService.parse("valid-token")).thenReturn(new AuthenticatedUser(7, "student@example.com", List.of()));
        when(userRepository.findById(7)).thenReturn(Optional.of(user));

        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(jwtService, userRepository, new ObjectMapper());
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer valid-token");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request, response, chain);

        assertEquals(423, response.getStatus());
        assertEquals("ACCOUNT_LOCKED",
                new ObjectMapper().readTree(response.getContentAsString())
                        .path("result").path("errorCode").asText());
        verify(chain, never()).doFilter(request, response);
    }

    @Test
    void activeUserContinuesThroughFilter() throws Exception {
        User user = new User();
        user.setStatus(UserStatus.ACTIVE);
        when(jwtService.parse("valid-token")).thenReturn(new AuthenticatedUser(7, "student@example.com", List.of()));
        when(userRepository.findById(7)).thenReturn(Optional.of(user));

        JwtAuthenticationFilter filter = new JwtAuthenticationFilter(jwtService, userRepository, new ObjectMapper());
        MockHttpServletRequest request = new MockHttpServletRequest();
        request.addHeader("Authorization", "Bearer valid-token");
        MockHttpServletResponse response = new MockHttpServletResponse();
        FilterChain chain = mock(FilterChain.class);

        filter.doFilter(request, response, chain);

        verify(chain).doFilter(request, response);
        assertEquals(200, response.getStatus());
    }
}
