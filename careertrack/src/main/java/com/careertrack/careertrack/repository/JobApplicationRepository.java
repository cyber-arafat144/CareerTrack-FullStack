package com.careertrack.careertrack.repository;

import com.careertrack.careertrack.model.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {

    // Custom Query Method: স্ট্যাটাস অনুযায়ী অ্যাপ্লিকেশন খোঁজার জন্য (যেমন: Applied, Interview)
    List<JobApplication> findByStatus(String status);

    // Custom Query Method: কোম্পানির নাম দিয়ে সার্চ করার জন্য
    List<JobApplication> findByCompanyNameContainingIgnoreCase(String companyName);
}
