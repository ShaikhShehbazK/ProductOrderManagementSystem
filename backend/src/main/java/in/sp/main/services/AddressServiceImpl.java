package in.sp.main.services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import in.sp.main.entities.Address;
import in.sp.main.entities.User;
import in.sp.main.exceptions.ResourceNotFoundException;
import in.sp.main.repositories.AddressRepository;
import in.sp.main.repositories.UserRepository;

@Service
public class AddressServiceImpl implements AddressService {

	@Autowired
	private AddressRepository addressRepository;

	@Autowired
	private UserRepository userRepository;

	@Override
	public Address addAddress(String email, Address address) {

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		address.setUser(user);

		return addressRepository.save(address);
	}

	@Override
	public List<Address> getMyAddresses(String email) {

		User user = userRepository.findByEmail(email)
				.orElseThrow(() -> new ResourceNotFoundException("User not found"));

		return addressRepository.findByUserId(user.getId());
	}

}
