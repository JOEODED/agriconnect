package com.agriconnect.orders;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="orders") public class CropOrder{
 @Id @GeneratedValue(strategy=GenerationType.UUID) public UUID id;
 public UUID listingId,buyerId,farmerId;public String buyerName,farmerName,product,unit,status,deliveryAddress;
 public int quantity;public BigDecimal unitPrice,total,commission;public boolean rated;public Instant createdAt=Instant.now(),updatedAt=Instant.now();}
