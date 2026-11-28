
package in.sp.main.services;

import java.util.List;

import in.sp.main.dto.LoginRequest;
import in.sp.main.dto.RegisterRequest;
import in.sp.main.entities.User;

public interface UserService {

    String registerUser(RegisterRequest request);

    String loginUser(LoginRequest request);
    
    List<User> getAllUsers();
    

    String updateUserRole(Long userId, Long roleId);
}
