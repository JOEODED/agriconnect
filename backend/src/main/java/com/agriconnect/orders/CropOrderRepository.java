package com.agriconnect.orders;
import java.util.*;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CropOrderRepository extends JpaRepository<CropOrder,UUID>{
 List<CropOrder> findByFarmerIdOrderByCreatedAtDesc(UUID farmerId);
 List<CropOrder> findByBuyerIdOrderByCreatedAtDesc(UUID buyerId);
}
