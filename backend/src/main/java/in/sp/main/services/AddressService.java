package in.sp.main.services;

import java.util.List;
import in.sp.main.entities.Address;

public interface AddressService {

    Address addAddress(String email, Address address);

    List<Address> getMyAddresses(String email);
}
