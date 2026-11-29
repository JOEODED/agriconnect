package com.agriconnect.listings;
import java.util.List;
import org.springframework.web.bind.annotation.*;
@RestController @RequestMapping("/api/analytics") public class AnalyticsController{
 public record PriceStat(String product,double avgPrice,double minPrice,double maxPrice,long listings,long totalQuantity){}
 private final ListingRepository listings;public AnalyticsController(ListingRepository l){listings=l;}
 @GetMapping("/prices") public List<PriceStat> prices(){return listings.priceStats().stream().map(r->new PriceStat((String)r[0],((Number)r[1]).doubleValue(),((Number)r[2]).doubleValue(),((Number)r[3]).doubleValue(),((Number)r[4]).longValue(),((Number)r[5]).longValue())).toList();}
}
