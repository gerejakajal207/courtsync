package com.sgt.quickcourt.controller;

import com.sgt.quickcourt.dto.RejectRequestDTO;
import com.sgt.quickcourt.service.AdminService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    @Autowired
    AdminService adminService;

    @GetMapping("/venues")
    public ResponseEntity<?> getVenues(@RequestParam(defaultValue = "pending") String status) {
        try {
            return ResponseEntity.ok(adminService.getVenues(status));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/venues/{id}/approve")
    public ResponseEntity<?> approve(@PathVariable long id) {
        try {
            adminService.approve(id);
            return ResponseEntity.ok(Map.of("venueId", id, "approvalStatus", "approved"));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        }
    }

    @PostMapping("/venues/{id}/reject")
    public ResponseEntity<?> reject(@PathVariable long id, @RequestBody RejectRequestDTO body) {
        try {
            adminService.reject(id, body.getReason());
            return ResponseEntity.ok(Map.of("venueId", id, "approvalStatus", "rejected"));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        } catch (IllegalStateException e) {
            return ResponseEntity.status(409).body(Map.of("message", e.getMessage()));
        }
    }
    @Autowired
    com.sgt.quickcourt.service.StatsService statsService;

    @GetMapping("/stats")
    public ResponseEntity<?> stats() {
        return ResponseEntity.ok(statsService.adminStats());
    }
}