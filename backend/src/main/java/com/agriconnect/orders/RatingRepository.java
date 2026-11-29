package com.agriconnect.orders;
import java.util.UUID;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
public interface RatingRepository extends JpaRepository<Rating,UUID>{
 @Query("select avg(r.stars) from Rating r where r.farmerId=:f") Double avgForFarmer(@Param("f") UUID f);
 long countByFarmerId(UUID farmerId);
}
