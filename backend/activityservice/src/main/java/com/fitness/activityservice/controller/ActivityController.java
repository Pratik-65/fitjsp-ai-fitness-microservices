package com.fitness.activityservice.controller;

import com.fitness.activityservice.dto.ActivityRequest;
import com.fitness.activityservice.dto.ActivityResponse;
import com.fitness.activityservice.service.ActivityService;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import reactor.core.publisher.Mono;

import java.util.List;

@RestController
@RequestMapping("/api/activities")
@AllArgsConstructor
public class ActivityController {

    private ActivityService activityService;

    @PostMapping
    public Mono<ResponseEntity<ActivityResponse>> trackActivity(@RequestBody ActivityRequest request, @RequestHeader("X-User-ID") String userId) {
        if (userId != null){
            request.setUserId(userId);
        }
        return activityService.trackActivity(request)
                .map(ResponseEntity::ok);
    }

    @GetMapping
    public Mono<ResponseEntity<List<ActivityResponse>>> getUserActivities(@RequestHeader("X-User-ID") String userId) {
        return activityService.getUserActivities(userId)
                .map(ResponseEntity::ok);
    }

    @GetMapping("/{activityId}")
    public Mono<ResponseEntity<ActivityResponse>> getActivity(@PathVariable String activityId) {
        return activityService.getActivityById(activityId)
                .map(ResponseEntity::ok);
    }
}