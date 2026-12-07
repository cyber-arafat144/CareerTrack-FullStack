package com.careertrack.careertrack.service;

import com.careertrack.careertrack.model.JobApplication;
import com.careertrack.careertrack.repository.JobApplicationRepository;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
public class JobApplicationServiceImpl implements JobApplicationService {

    private final JobApplicationRepository repository;

    // Constructor Injection (Spring Boot-এর সেরা পদ্ধতি)
    public JobApplicationServiceImpl(JobApplicationRepository repository) {
        this.repository = repository;
    }

    @Override
    public JobApplication createApplication(JobApplication application) {
        // যদি ইউজার কোনো status না দেয়, তবে ডিফল্ট হিসেবে "Applied" সেট হবে
        if (application.getStatus() == null || application.getStatus().isEmpty()) {
            application.setStatus("Applied");
        }
        return repository.save(application);
    }

    @Override
    public List<JobApplication> getAllApplications() {
        return repository.findAll();
    }

    @Override
    public JobApplication getApplicationById(Long id) {
        return repository.findById(id)
                .orElseThrow(() -> new RuntimeException("Job Application not found with id: " + id));
    }

    @Override
    public JobApplication updateApplication(Long id, JobApplication updatedApplication) {
        JobApplication existing = getApplicationById(id);
        
        existing.setCompanyName(updatedApplication.getCompanyName());
        existing.setPosition(updatedApplication.getPosition());
        existing.setJobType(updatedApplication.getJobType());
        existing.setStatus(updatedApplication.getStatus());
        existing.setAppliedDate(updatedApplication.getAppliedDate());
        existing.setDeadline(updatedApplication.getDeadline());
        existing.setNotes(updatedApplication.getNotes());
        
        return repository.save(existing);
    }

    @Override
    public void deleteApplication(Long id) {
        JobApplication existing = getApplicationById(id);
        repository.delete(existing);
    }

    @Override
    public List<JobApplication> getApplicationsByStatus(String status) {
        return repository.findByStatus(status);
    }

    @Override
    public List<JobApplication> searchByCompany(String companyName) {
        return repository.findByCompanyNameContainingIgnoreCase(companyName);
    }
}