package com.lnct.pharmacy.config;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.lnct.pharmacy.entity.Admin;
import com.lnct.pharmacy.repository.AdminRepository;

/** Loads admin credentials from the Admin table for Spring Security. */
@Service
public class AdminUserDetailsService implements UserDetailsService {

    private final AdminRepository adminRepository;

    @Autowired
    public AdminUserDetailsService(AdminRepository adminRepository) {
        this.adminRepository = adminRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String username) throws UsernameNotFoundException {
        Admin admin = adminRepository.findByUsername(username)
            .orElseThrow(() -> new UsernameNotFoundException("Admin not found: " + username));
        return User.withUsername(admin.getUsername())
            .password(admin.getPassword())
            .roles("ADMIN")
            .build();
    }
}
