package com.agriconnect.users;
import jakarta.persistence.*;
import java.time.Instant;
import java.util.UUID;
@Entity @Table(name="users") public class User{
 @Id @GeneratedValue(strategy=GenerationType.UUID) public UUID id;
 public String email,passwordHash,fullName,role,state,phone;public Instant createdAt=Instant.now();}
