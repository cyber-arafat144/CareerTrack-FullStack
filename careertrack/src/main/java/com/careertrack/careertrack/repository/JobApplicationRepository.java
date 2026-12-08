package com.careertrack.careertrack.repository;

import com.careertrack.careertrack.model.JobApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;

public interface JobApplicationRepository extends JpaRepository<JobApplication, Long> {
    List<JobApplication> findByUserIdOrderByIdDesc(Long userId);
}