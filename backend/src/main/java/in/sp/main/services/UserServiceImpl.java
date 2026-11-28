package in.sp.main.services;

import org.springframework.stereotype.Service;

import in.sp.main.dto.LoginRequest;
import in.sp.main.dto.RegisterRequest;
import in.sp.main.entities.Role;
import in.sp.main.entities.User;
import in.sp.main.exceptions.EmailAlreadyExistsException;
import in.sp.main.exceptions.InvalidCredentialsException;
import in.sp.main.exceptions.ResourceNotFoundException;
import in.sp.main.repositories.RoleRepository;
import in.sp.main.repositories.UserRepository;
import in.sp.main.security.JwtService;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;

@Service
public class UserServiceImpl implements UserService {

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private RoleRepository roleRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;
	
	@Autowired
	private JwtService jwtService;

	@Override
	public String registerUser(RegisterRequest request) {

		if (userRepository.existsByEmail(request.getEmail())) {
			throw new EmailAlreadyExistsException("Email already registered");
		}

		Role role = roleRepository.findByName("USER")
							.orElseThrow(() -> new ResourceNotFoundException("USER role not found"));

		User user = new User();

		user.setName(request.getName());
		user.setEmail(request.getEmail());

		user.setPassword(passwordEncoder.encode(request.getPassword()));
		user.setRole(role);

		userRepository.save(user);
		

		return "User registered successfully";
	}
	
	@Override
	public String loginUser(LoginRequest request) {

	    User user = userRepository.findByEmail(request.getEmail())
	            .orElseThrow(() -> new InvalidCredentialsException("Invalid email or password"));

	    if (!passwordEncoder.matches(request.getPassword(), user.getPassword())) {
	        throw new InvalidCredentialsException("Invalid email or password");
	    }

	    return jwtService.generateToken(user.getEmail());
	}

	@Override
	public List<User> getAllUsers() {
	    return userRepository.findAll();
	}

	@Override
	public String updateUserRole(Long userId, Long roleId) {

	    User user = userRepository.findById(userId)
	            .orElseThrow(() -> new ResourceNotFoundException("User not found"));

	    Role role = roleRepository.findById(roleId)
	            .orElseThrow(() -> new ResourceNotFoundException("Role not found"));

	    user.setRole(role);

	    userRepository.save(user);

	    return "User role updated successfully";
	}
}
