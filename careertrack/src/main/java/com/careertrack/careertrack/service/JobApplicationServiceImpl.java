package com.careertrack.careertrack.service;

import com.careertrack.careertrack.model.*;
import com.careertrack.careertrack.repository.*;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;

@Service
public class JobApplicationServiceImpl implements JobApplicationService {

    private final JobApplicationRepository appRepo;
    private final UserRepository userRepo;
    private final CompanyRepository companyRepo;

    public JobApplicationServiceImpl(JobApplicationRepository appRepo, UserRepository userRepo, CompanyRepository companyRepo) {
        this.appRepo = appRepo;
        this.userRepo = userRepo;
        this.companyRepo = companyRepo;
    }

    @Override
    public List<JobApplication> getUserApplications(Long userId) {
        return appRepo.findByUserIdOrderByIdDesc(userId);
    }

    @Override
    public JobApplication createApplication(Long userId, Map<String, Object> payload) {
        User user = userRepo.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        String companyName = payload.get("companyName").toString().trim();
        String location = payload.getOrDefault("companyLocation", "").toString();
        String website = payload.getOrDefault("companyWebsite", "").toString();

        Company company = companyRepo.findByNameIgnoreCase(companyName).orElseGet(() -> {
            Company newComp = new Company();
            newComp.setName(companyName);
            return newComp;
        });
        if (!location.isEmpty()) company.setLocation(location);
        if (!website.isEmpty()) company.setWebsite(website);
        company = companyRepo.save(company);

        JobApplication app = new JobApplication();
        app.setUser(user);
        app.setCompany(company);
        app.setPosition(payload.get("position").toString());
        app.setJobType(JobType.valueOf(payload.getOrDefault("jobType", "INTERNSHIP").toString()));
        app.setStatus(ApplicationStatus.valueOf(payload.getOrDefault("status", "APPLIED").toString()));

        if (payload.get("appliedDate") != null && !payload.get("appliedDate").toString().isEmpty()) {
            app.setAppliedDate(LocalDate.parse(payload.get("appliedDate").toString()));
        }
        if (payload.get("deadline") != null && !payload.get("deadline").toString().isEmpty()) {
            app.setDeadline(LocalDate.parse(payload.get("deadline").toString()));
        }
        if (payload.get("interviewDateTime") != null && !payload.get("interviewDateTime").toString().isEmpty()) {
            app.setInterviewDateTime(LocalDateTime.parse(payload.get("interviewDateTime").toString()));
        }
        app.setNotes(payload.getOrDefault("notes", "").toString());

        return appRepo.save(app);
    }

    @Override
    public JobApplication updateStatus(Long id, ApplicationStatus status, String interviewDateTime) {
        JobApplication app = appRepo.findById(id)
                .orElseThrow(() -> new RuntimeException("Application not found"));
        app.setStatus(status);
        if (interviewDateTime != null && !interviewDateTime.isEmpty()) {
            app.setInterviewDateTime(LocalDateTime.parse(interviewDateTime));
        }
        return appRepo.save(app);
    }

    @Override
    public void deleteApplication(Long id) {
        appRepo.deleteById(id);
    }
}