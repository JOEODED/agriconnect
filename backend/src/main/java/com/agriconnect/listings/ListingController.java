package com.agriconnect.listings;
import com.agriconnect.common.*;
import com.agriconnect.orders.RatingRepository;
import com.agriconnect.users.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.BigDecimal;
import java.util.*;
import java.util.stream.Collectors;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api") public class ListingController{
 public record ListingReq(@NotBlank String product,@NotBlank String category,@NotBlank String unit,@Min(0) int quantityAvailable,@NotNull @Positive BigDecimal pricePerUnit,@NotBlank String state,String description){}
 public record ListingView(UUID id,String farmerName,Double farmerRating,long ratingCount,String product,String category,String unit,int quantityAvailable,BigDecimal pricePerUnit,String state,String description){}
 private final ListingRepository listings;private final UserRepository users;private final RatingRepository ratings;
 public ListingController(ListingRepository l,UserRepository u,RatingRepository r){listings=l;users=u;ratings=r;}
 @GetMapping("/listings") public List<ListingView> search(@RequestParam(defaultValue="") String q,@RequestParam(defaultValue="") String state){return view(listings.search(q,state));}
 @GetMapping("/my/listings") @PreAuthorize("hasRole('FARMER')") public List<ListingView> mine(){return view(listings.findByFarmerIdAndActiveTrueOrderByCreatedAtDesc(AuthUser.current().userId()));}
 @PostMapping("/listings") @PreAuthorize("hasRole('FARMER')") @ResponseStatus(HttpStatus.CREATED) public ListingView create(@Valid @RequestBody ListingReq r){
  Listing l=new Listing();l.farmerId=AuthUser.current().userId();apply(l,r);return view(List.of(listings.save(l))).get(0);}
 @PutMapping("/listings/{id}") @PreAuthorize("hasRole('FARMER')") public ListingView update(@PathVariable UUID id,@Valid @RequestBody ListingReq r){Listing l=own(id);apply(l,r);return view(List.of(listings.save(l))).get(0);}
 @DeleteMapping("/listings/{id}") @PreAuthorize("hasRole('FARMER')") @ResponseStatus(HttpStatus.NO_CONTENT) public void remove(@PathVariable UUID id){Listing l=own(id);l.active=false;listings.save(l);}
 private void apply(Listing l,ListingReq r){l.product=r.product().trim();l.category=r.category();l.unit=r.unit();l.quantityAvailable=r.quantityAvailable();l.pricePerUnit=r.pricePerUnit();l.state=r.state();l.description=r.description();}
 private Listing own(UUID id){Listing l=listings.findById(id).orElseThrow(()->new ApiException(HttpStatus.NOT_FOUND,"Listing not found"));
  if(!l.active||!l.farmerId.equals(AuthUser.current().userId())) throw new ApiException(HttpStatus.NOT_FOUND,"Listing not found");return l;}
 private List<ListingView> view(List<Listing> ls){
  Map<UUID,User> farmers=users.findAllById(ls.stream().map(l->l.farmerId).collect(Collectors.toSet())).stream().collect(Collectors.toMap(u->u.id,u->u));
  return ls.stream().map(l->new ListingView(l.id,farmers.get(l.farmerId).fullName,ratings.avgForFarmer(l.farmerId),ratings.countByFarmerId(l.farmerId),l.product,l.category,l.unit,l.quantityAvailable,l.pricePerUnit,l.state,l.description)).toList();}
}
