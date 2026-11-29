package com.agriconnect.listings;
import jakarta.persistence.LockModeType;
import java.util.*;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
public interface ListingRepository extends JpaRepository<Listing,UUID>{
 @Query("select l from Listing l where l.active=true and l.quantityAvailable>0 and lower(l.product) like lower(concat('%',:q,'%')) and (:state='' or l.state=:state) order by l.pricePerUnit") List<Listing> search(@Param("q") String q,@Param("state") String state);
 List<Listing> findByFarmerIdAndActiveTrueOrderByCreatedAtDesc(UUID farmerId);
 @Lock(LockModeType.PESSIMISTIC_WRITE) @Query("select l from Listing l where l.id=:id") Optional<Listing> lockById(@Param("id") UUID id);
 @Query("select l.product,avg(l.pricePerUnit),min(l.pricePerUnit),max(l.pricePerUnit),count(l),sum(l.quantityAvailable) from Listing l where l.active=true and l.quantityAvailable>0 group by l.product order by l.product") List<Object[]> priceStats();
}
