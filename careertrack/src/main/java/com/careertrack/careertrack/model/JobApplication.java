package com.careertrack.careertrack.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Table;
import java.time.LocalDate;

@Entity
@Table(name = "job_applications")
public class JobApplication extends BaseEntity {

    private String companyName;
    private String position;
    private String jobType; // যেমন: Full-time, Internship, Part-time
    private String status;  // যেমন: Applied, Interview, Offer, Rejected
    private LocalDate appliedDate;
    private LocalDate deadline;
    private String notes;

    // Default Constructor (JPA-এর জন্য আবশ্যক)
    public JobApplication() {
        super(); // Parent ক্লাস BaseEntity-এর constructor কল করবে
    }

    // Parameterized Constructor
    public JobApplication(String companyName, String position, String jobType, String status, LocalDate appliedDate, LocalDate deadline, String notes) {
        super();
        this.companyName = companyName;
        this.position = position;
        this.jobType = jobType;
        this.status = status;
        this.appliedDate = appliedDate;
        this.deadline = deadline;
        this.notes = notes;
    }

    // Getters and Setters (Encapsulation)
    public String getCompanyName() {
        return companyName;
    }

    public void setCompanyName(String companyName) {
        this.companyName = companyName;
    }

    public String getPosition() {
        return position;
    }

    public void setPosition(String position) {
        this.position = position;
    }

    public String getJobType() {
        return jobType;
    }

    public void setJobType(String jobType) {
        this.jobType = jobType;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public LocalDate getAppliedDate() {
        return appliedDate;
    }

    public void setAppliedDate(LocalDate appliedDate) {
        this.appliedDate = appliedDate;
    }

    public LocalDate getDeadline() {
        return deadline;
    }

    public void setDeadline(LocalDate deadline) {
        this.deadline = deadline;
    }

    public String getNotes() {
        return notes;
    }

    public void setNotes(String notes) {
        this.notes = notes;
    }

    // Polymorphism: Method Overriding
    @Override
    public String toString() {
        return "JobApplication [id=" + getId() + ", company=" + companyName + ", position=" + position + ", status=" + status + "]";
    }
}