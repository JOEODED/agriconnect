package com.agriconnect.orders;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="ratings") public class Rating{
 @Id @GeneratedValue(strategy=GenerationType.UUID) public UUID id;
 public UUID orderId,farmerId,buyerId;public int stars;public String comment;public Instant createdAt=Instant.now();}
