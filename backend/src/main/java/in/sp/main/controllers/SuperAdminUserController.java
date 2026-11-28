package in.sp.main.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import in.sp.main.entities.User;
import in.sp.main.services.UserService;

@RestController
@RequestMapping("/super-admin/users")
public class SuperAdminUserController {

    @Autowired
    private UserService userService;

    @GetMapping
    public List<User> getAllUsers() {
        return userService.getAllUsers();
    }

    @PutMapping("/{userId}/role/{roleId}")
    public String updateUserRole(
            @PathVariable Long userId,
            @PathVariable Long roleId) {

        return userService.updateUserRole(userId, roleId);
    }
    
}