package com.agriconnect.common;
import java.util.UUID;
import org.springframework.security.core.context.SecurityContextHolder;
public record AuthUser(UUID userId,String role){public static AuthUser current(){return (AuthUser)SecurityContextHolder.getContext().getAuthentication().getPrincipal();}}
