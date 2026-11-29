package com.agriconnect.orders;
import com.agriconnect.common.*;
import com.agriconnect.listings.*;
import com.agriconnect.users.*;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.math.*;
import java.time.Instant;
import java.util.*;
import org.springframework.http.HttpStatus;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/orders") public class OrderController{
 public record OrderReq(@NotNull UUID listingId,@Min(1) int quantity,@NotBlank String deliveryAddress){}
 public record StatusReq(@Pattern(regexp="CONFIRMED|IN_TRANSIT|DELIVERED|CANCELLED") String status){}
 public record RatingReq(@Min(1) @Max(5) int stars,String comment){}
 private static final BigDecimal COMMISSION=new BigDecimal("0.03");
 private static final Map<String,String> NEXT=Map.of("PLACED","CONFIRMED","CONFIRMED","IN_TRANSIT","IN_TRANSIT","DELIVERED");
 private final CropOrderRepository orders;private final ListingRepository listings;private final UserRepository users;private final RatingRepository ratings;
 public OrderController(CropOrderRepository o,ListingRepository l,UserRepository u,RatingRepository r){orders=o;listings=l;users=u;ratings=r;}
 /** Stock is deducted in the same transaction as the order, with the listing row locked. */
 @PostMapping @PreAuthorize("hasRole('BUYER')") @Transactional @ResponseStatus(HttpStatus.CREATED) public CropOrder place(@Valid @RequestBody OrderReq r){
  AuthUser u=AuthUser.current();
  Listing l=listings.lockById(r.listingId()).orElseThrow(()->new ApiException(HttpStatus.NOT_FOUND,"Listing not found"));
  if(!l.active) throw new ApiException(HttpStatus.BAD_REQUEST,"This listing is no longer available");
  if(l.quantityAvailable<r.quantity()) throw new ApiException(HttpStatus.BAD_REQUEST,"Only "+l.quantityAvailable+" "+l.unit+" available");
  l.quantityAvailable-=r.quantity();listings.save(l);
  CropOrder o=new CropOrder();o.listingId=l.id;o.buyerId=u.userId();o.farmerId=l.farmerId;
  o.buyerName=users.findById(u.userId()).orElseThrow().fullName;o.farmerName=users.findById(l.farmerId).orElseThrow().fullName;
  o.product=l.product;o.unit=l.unit;o.quantity=r.quantity();o.unitPrice=l.pricePerUnit;o.deliveryAddress=r.deliveryAddress();
  o.total=l.pricePerUnit.multiply(BigDecimal.valueOf(r.quantity()));o.commission=o.total.multiply(COMMISSION).setScale(2,RoundingMode.HALF_UP);o.status="PLACED";
  return orders.save(o);}
 @GetMapping public List<CropOrder> list(){AuthUser u=AuthUser.current();
  return "FARMER".equals(u.role())?orders.findByFarmerIdOrderByCreatedAtDesc(u.userId()):orders.findByBuyerIdOrderByCreatedAtDesc(u.userId());}
 @PatchMapping("/{id}/status") @Transactional public CropOrder status(@PathVariable UUID id,@Valid @RequestBody StatusReq r){
  AuthUser u=AuthUser.current();boolean farmer="FARMER".equals(u.role());
  CropOrder o=orders.findById(id).orElseThrow(()->new ApiException(HttpStatus.NOT_FOUND,"Order not found"));
  if(!(farmer?o.farmerId:o.buyerId).equals(u.userId())) throw new ApiException(HttpStatus.NOT_FOUND,"Order not found");
  String to=r.status(),from=o.status;
  boolean ok=to.equals("CANCELLED")?(farmer?(from.equals("PLACED")||from.equals("CONFIRMED")):from.equals("PLACED")):farmer&&to.equals(NEXT.get(from));
  if(!ok) throw new ApiException(HttpStatus.BAD_REQUEST,"Cannot change an order from "+from+" to "+to);
  if(to.equals("CANCELLED")){Listing l=listings.lockById(o.listingId).orElseThrow();l.quantityAvailable+=o.quantity;listings.save(l);}
  o.status=to;o.updatedAt=Instant.now();return orders.save(o);}
 @PostMapping("/{id}/rating") @PreAuthorize("hasRole('BUYER')") @Transactional public CropOrder rate(@PathVariable UUID id,@Valid @RequestBody RatingReq r){
  AuthUser u=AuthUser.current();
  CropOrder o=orders.findById(id).filter(x->x.buyerId.equals(u.userId())).orElseThrow(()->new ApiException(HttpStatus.NOT_FOUND,"Order not found"));
  if(!o.status.equals("DELIVERED")) throw new ApiException(HttpStatus.BAD_REQUEST,"You can rate an order after it is delivered");
  if(o.rated) throw new ApiException(HttpStatus.CONFLICT,"You already rated this order");
  Rating g=new Rating();g.orderId=o.id;g.farmerId=o.farmerId;g.buyerId=o.buyerId;g.stars=r.stars();g.comment=r.comment();ratings.save(g);
  o.rated=true;return orders.save(o);}
}
