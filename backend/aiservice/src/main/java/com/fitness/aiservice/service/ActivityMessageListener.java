package com.fitness.aiservice.service;

import com.fitness.aiservice.model.Activity;
import com.fitness.aiservice.model.Recommendation;
import com.fitness.aiservice.repository.RecommendationRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.amqp.rabbit.annotation.RabbitListener;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.LocalDateTime;
import java.util.Arrays;
import java.util.Collections;

@Service
@Slf4j
@RequiredArgsConstructor
public class ActivityMessageListener {

    private final ActivityAIService aiService;
    private final RecommendationRepository recommendationRepository;

    @RabbitListener(queues = "activity.queue")
    public void processActivity(Activity activity) {
        log.info("Received activity for processing: {}", activity.getId());

        // Skip if already processed
        if (recommendationRepository.findByActivityId(activity.getId()).isPresent()) {
            log.info("Recommendation already exists for: {}, skipping.", activity.getId());
            return;
        }

        try {
            Recommendation recommendation = aiService.generateRecommendation(activity);
            recommendationRepository.save(recommendation);
            log.info("✅ Recommendation saved for activity: {}", activity.getId());

        } catch (WebClientResponseException.TooManyRequests e) {
            log.warn("⚠️ Gemini 429. Waiting 65 seconds before retry for: {}", activity.getId());
            try {
                Thread.sleep(65000); // wait longer than Gemini's 60s window
                Recommendation recommendation = aiService.generateRecommendation(activity);
                recommendationRepository.save(recommendation);
                log.info("✅ Retry successful. Recommendation saved for: {}", activity.getId());
            } catch (Exception retryEx) {
                log.warn("⚠️ Retry also failed. Saving default recommendation for: {}", activity.getId());
                recommendationRepository.save(buildDefaultRecommendation(activity));
            }
            // ✅ Never rethrow — Spring AMQP won't retry again

        } catch (Exception e) {
            log.error("❌ Unexpected error for: {}. Saving default.", activity.getId(), e);
            recommendationRepository.save(buildDefaultRecommendation(activity));
            // ✅ Never rethrow — message is always handled
        }
    }

    private Recommendation buildDefaultRecommendation(Activity activity) {
        return Recommendation.builder()
                .activityId(activity.getId())
                .userId(activity.getUserId())
                .activityType(activity.getType())
                .recommendation("Great job completing your " + activity.getType().toLowerCase() +
                        " session! AI analysis is temporarily unavailable but your activity has been recorded.")
                .improvements(Collections.singletonList(
                        "Keep maintaining your current fitness routine consistently"))
                .suggestions(Collections.singletonList(
                        "Try varying your workout intensity to challenge yourself"))
                .safety(Arrays.asList(
                        "Always warm up before exercise",
                        "Stay hydrated throughout your workout",
                        "Listen to your body and rest when needed"
                ))
                .createdAt(LocalDateTime.now())
                .build();
    }
}