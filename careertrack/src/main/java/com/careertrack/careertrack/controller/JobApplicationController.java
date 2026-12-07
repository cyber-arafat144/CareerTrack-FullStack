package com.careertrack.careertrack.controller;

import com.careertrack.careertrack.model.JobApplication;
import com.careertrack.careertrack.service.JobApplicationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*") // React ফ্রন্টএন্ডের সাথে কানেক্ট করার অনুমতি দেয়
public class JobApplicationController {

    private final JobApplicationService service;

    public JobApplicationController(JobApplicationService service) {
        this.service = service;
    }

    // ১. নতুন Job Application যোগ করা (POST)
    @PostMapping
    public ResponseEntity<JobApplication> createApplication(@RequestBody JobApplication application) {
        return new ResponseEntity<>(service.createApplication(application), HttpStatus.CREATED);
    }

    // ২. সব Job Application দেখা (GET)
    @GetMapping
    public ResponseEntity<List<JobApplication>> getAllApplications() {
        return ResponseEntity.ok(service.getAllApplications());
    }

    // ৩. নির্দিষ্ট ID দিয়ে একটি Application দেখা (GET)
    @GetMapping("/{id}")
    public ResponseEntity<JobApplication> getApplicationById(@PathVariable Long id) {
        return ResponseEntity.ok(service.getApplicationById(id));
    }

    // ৪. তথ্য আপডেট করা (PUT)
    @PutMapping("/{id}")
    public ResponseEntity<JobApplication> updateApplication(@PathVariable Long id, @RequestBody JobApplication application) {
        return ResponseEntity.ok(service.updateApplication(id, application));
    }

    // ৫. ডিলিট করা (DELETE)
    @DeleteMapping("/{id}")
    public ResponseEntity<String> deleteApplication(@PathVariable Long id) {
        service.deleteApplication(id);
        return ResponseEntity.ok("Application deleted successfully!");
    }

    // ৬. Status দিয়ে ফিল্টার করা (GET)
    @GetMapping("/status/{status}")
    public ResponseEntity<List<JobApplication>> getByStatus(@PathVariable String status) {
        return ResponseEntity.ok(service.getApplicationsByStatus(status));
    }

    // ৭. Company Name দিয়ে সার্চ করা (GET)
    @GetMapping("/search")
    public ResponseEntity<List<JobApplication>> searchByCompany(@RequestParam String company) {
        return ResponseEntity.ok(service.searchByCompany(company));
    }
}