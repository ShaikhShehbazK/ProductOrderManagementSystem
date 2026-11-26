package in.sp.main.config;

import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import in.sp.main.entities.Role;
import in.sp.main.repositories.RoleRepository;

@Configuration
public class DataInitializer {

    @Bean
    CommandLineRunner initializeRoles(RoleRepository roleRepository) {

        return args -> {

            String[] roles = {"USER", "ADMIN", "SUPER_ADMIN"};

            for (String roleName : roles) {

                if (roleRepository.findByName(roleName).isEmpty()) {

                    Role role = new Role();
                    role.setName(roleName);

                    roleRepository.save(role);
                }
            }

            System.out.println("Default roles initialized!");
        };
    }
}