package com.careertrack.careertrack.controller;

import com.careertrack.careertrack.model.ApplicationStatus;
import com.careertrack.careertrack.model.Company;
import com.careertrack.careertrack.model.JobApplication;
import com.careertrack.careertrack.repository.CompanyRepository;
import com.careertrack.careertrack.service.JobApplicationService;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*")
public class JobApplicationController {

    private final JobApplicationService service;
    private final CompanyRepository companyRepo;

    public JobApplicationController(JobApplicationService service, CompanyRepository companyRepo) {
        this.service = service;
        this.companyRepo = companyRepo;
    }

    @GetMapping("/user/{userId}")
    public List<JobApplication> getByUser(@PathVariable Long userId) {
        return service.getUserApplications(userId);
    }

    @PostMapping("/user/{userId}")
    public JobApplication create(@PathVariable Long userId, @RequestBody Map<String, Object> payload) {
        return service.createApplication(userId, payload);
    }

    @PatchMapping("/{id}/status")
    public JobApplication updateStatus(@PathVariable Long id, @RequestBody Map<String, String> body) {
        ApplicationStatus status = ApplicationStatus.valueOf(body.get("status"));
        return service.updateStatus(id, status, body.get("interviewDateTime"));
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id) {
        service.deleteApplication(id);
    }

    @GetMapping("/companies")
    public List<Company> getAllCompanies() {
        return companyRepo.findAll();
    }
}