package com.example.journi.Model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;

@Entity
@Table(name = "stays")
public class Stay {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "trip_id", nullable = false)
    private Trip trip;

    @NotBlank(message = "Accommodation name is required")
    @Column(nullable = false)
    private String name;

    private String location;

    @DecimalMin(value = "0.0", message = "Price per night cannot be negative")
    @Column(precision = 12, scale = 2)
    private BigDecimal pricePerNight;

    @Min(value = 0, message = "Number of nights cannot be negative")
    private Integer nights;

    private LocalDate checkInDate;

    private LocalDate checkOutDate;

    @Column(length = 2000)
    private String bookingInfo;

    @Column(length = 2000)
    private String notes;

    public Stay() {
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Trip getTrip() {
        return trip;
    }

    public void setTrip(Trip trip) {
        this.trip = trip;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getLocation() {
        return location;
    }

    public void setLocation(String location) {
        this.location = location;
    }

    public BigDecimal getPricePerNight() {
        return pricePerNight;
    }

    public void setPricePerNight(BigDecimal pricePerNight) {
        this.pricePerNight = pricePerNight;
    }

    public Integer getNights() {
        return nights;
    }

    public void setNights(Integer nights) {
        this.nights = nights;
    }

    public LocalDate getCheckInDate() {
        return checkInDate;
    }

    public void setCheckInDate(LocalDate checkInDate) {
        this.checkInDate = checkInDate;
    }

    public LocalDate getCheckOutDate() {
        return checkOutDate;
    }

    public void setCheckOutDate(LocalDate checkOutDate) {
        this.checkOutDate = checkOutDate;
    }

    public String getBookingInfo() {
        return bookingInfo;
    }

    public void setBookingInfo(String bookingInfo) {
        this.bookingInfo = bookingInfo;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    /**
     * Total accommodation cost. When the number of nights is not given, it is derived
     * from the check-in and check-out dates.
     */
    @Transient
    public BigDecimal getTotal() {
        if (pricePerNight == null) {
            return BigDecimal.ZERO;
        }

        long numberOfNights = 0;

        if (nights != null) {
            numberOfNights = nights;
        } else if (checkInDate != null && checkOutDate != null && checkOutDate.isAfter(checkInDate)) {
            numberOfNights = ChronoUnit.DAYS.between(checkInDate, checkOutDate);
        }

        return pricePerNight.multiply(BigDecimal.valueOf(Math.max(numberOfNights, 0)));
    }
}
