package com.agriconnect.auth;
import com.agriconnect.common.*;
import com.agriconnect.users.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/auth") public class AuthController{
 public record RegisterReq(@NotBlank String fullName,@Email @NotBlank String email,@NotBlank @Size(min=8) String password,@Pattern(regexp="FARMER|BUYER") String role,String state,String phone){}
 public record LoginReq(@Email @NotBlank String email,@NotBlank String password){}
 public record AuthRes(String token,String role,String fullName){}
 private final UserRepository users;private final PasswordEncoder enc;private final JwtService jwt;
 public AuthController(UserRepository u,PasswordEncoder e,JwtService j){users=u;enc=e;jwt=j;}
 @PostMapping("/register") @ResponseStatus(HttpStatus.CREATED) public AuthRes register(@Valid @RequestBody RegisterReq r){
  String email=r.email().toLowerCase();
  if(users.existsByEmail(email)) throw new ApiException(HttpStatus.CONFLICT,"Email already registered");
  User u=new User();u.email=email;u.passwordHash=enc.encode(r.password());u.fullName=r.fullName();u.role=r.role();u.state=r.state();u.phone=r.phone();
  return res(users.save(u));}
 @PostMapping("/login") public AuthRes login(@Valid @RequestBody LoginReq r){
  User u=users.findByEmail(r.email().toLowerCase()).filter(x->enc.matches(r.password(),x.passwordHash)).orElseThrow(()->new ApiException(HttpStatus.UNAUTHORIZED,"Invalid email or password"));
  return res(u);}
 private AuthRes res(User u){return new AuthRes(jwt.create(new AuthUser(u.id,u.role)),u.role,u.fullName);}
}
