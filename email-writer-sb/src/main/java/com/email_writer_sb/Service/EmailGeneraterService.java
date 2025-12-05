package com.email_writer_sb.Service;

import com.email_writer_sb.models.EmailRequest;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.List;
import java.util.Map;

@Service
public class EmailGeneraterService {
    private final WebClient webClient;
    private final String apikey;

    public EmailGeneraterService(WebClient.Builder webClientBuilder,
                                 @Value("${gemini.api.url}") String baseURL,
                                 @Value("${gemini.api.key}") String geminiAPIKey) {
        this.webClient = webClientBuilder
                .baseUrl(baseURL)
                .build();
        this.apikey = geminiAPIKey;
    }

    public String generateEmailReady(EmailRequest emailRequest) {
        //Build Prompt
        String prompt = buildPrompot(emailRequest);

        //Prepare Row JSON Format
        Map<String, Object> requestBody = Map.of(
                "contents", List.of(
                        Map.of("parts", List.of(
                                Map.of("text", prompt)
                        ))
                )
        );

        //Send Request
        String response = webClient.post()
                .uri(uriBuilder -> uriBuilder
                        .path("/v1beta/models/gemini-2.5-flash:generateContent")
                        .build())
                .header("x-goog-api-key",apikey)
                .header("Content-Type","application/json")
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();
        //Extract Response
            return extractResponseContent(response);


    }

    private String extractResponseContent(String response)  {

        try {
        ObjectMapper mapper =new ObjectMapper();
        JsonNode root = mapper.readTree(response);

        return root.path("candidates")
                .get(0)
                .path("content")
                .path("parts")
                .get(0)
                .path("text")
                .asText();
        } catch (JsonProcessingException e) {
            throw new RuntimeException(e);
        }
    }

    private String buildPrompot(EmailRequest emailRequest) {

        StringBuilder prompt = new StringBuilder();
        prompt.append("Generate a professional email reply for the following email:");

       if(emailRequest. getTone() != null && !emailRequest.getTone().isEmpty()){
           prompt.append("Use a ").append(emailRequest.getTone()).append(" tone.");
           //Use a Casual Tone, Professional Tone, Angry Tone
       }
        prompt.append("Original Email: \n").append(emailRequest.getEmailContent());
       return prompt.toString();
    }
}
