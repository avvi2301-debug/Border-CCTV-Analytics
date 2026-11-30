package Border.CCTV.Backend.controller;
import Border.CCTV.Backend.model.Alert;
import Border.CCTV.Backend.repository.AlertRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/alerts")
public class AlertController {
 private final AlertRepository repo; public AlertController(AlertRepository repo){this.repo=repo;}
 @GetMapping public List<Alert> all(){return repo.findAllByOrderByCreatedAtDesc();}
 @PostMapping public ResponseEntity<Alert> create(@RequestBody Alert a){if(a.getStatus()==null||a.getStatus().isBlank())a.setStatus("New");return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(a));}
 @PatchMapping("/{id}/status") public ResponseEntity<?> status(@PathVariable Long id,@RequestBody Map<String,String> body){return repo.findById(id).map(a->{a.setStatus(body.getOrDefault("status",a.getStatus()));return ResponseEntity.ok(repo.save(a));}).orElseGet(()->ResponseEntity.notFound().build());}
}
