
package in.sp.main.services;

import in.sp.main.dto.LoginRequest;
import in.sp.main.dto.RegisterRequest;

public interface UserService {

    String registerUser(RegisterRequest request);

    String loginUser(LoginRequest request);
}
