package com.email_writer_sb.Controller;

import com.email_writer_sb.Service.EmailGeneraterService;
import com.email_writer_sb.models.EmailRequest;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/email")
@CrossOrigin(origins = "*")
public class EmailGenerateController {
    private EmailGeneraterService emailGeneraterService;
    public EmailGenerateController(EmailGeneraterService emailGeneraterService) {
        this.emailGeneraterService = emailGeneraterService;
    }
    @PostMapping("/generate")
    public ResponseEntity<String> generateEmail(@RequestBody EmailRequest emailRequest){
       String response = emailGeneraterService.generateEmailReady(emailRequest);
        return ResponseEntity.ok(response);
    }

}
