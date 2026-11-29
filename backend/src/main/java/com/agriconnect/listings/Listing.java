package com.agriconnect.listings;
import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="listings") public class Listing{
 @Id @GeneratedValue(strategy=GenerationType.UUID) public UUID id;
 public UUID farmerId;public String product,category,unit,state,description;public int quantityAvailable;public BigDecimal pricePerUnit;public boolean active=true;public Instant createdAt=Instant.now();}
