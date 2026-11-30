package Border.CCTV.Backend.controller;
import Border.CCTV.Backend.model.Incident;
import Border.CCTV.Backend.repository.IncidentRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/incidents")
public class IncidentController {
 private final IncidentRepository repo; public IncidentController(IncidentRepository repo){this.repo=repo;}
 @GetMapping public List<Incident> all(){return repo.findAllByOrderByCreatedAtDesc();}
 @PostMapping public ResponseEntity<Incident> create(@RequestBody Incident i){if(i.getStatus()==null||i.getStatus().isBlank())i.setStatus("Open");return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(i));}
 @PatchMapping("/{id}/status") public ResponseEntity<?> status(@PathVariable Long id,@RequestBody Map<String,String> body){return repo.findById(id).map(i->{i.setStatus(body.getOrDefault("status",i.getStatus()));return ResponseEntity.ok(repo.save(i));}).orElseGet(()->ResponseEntity.notFound().build());}
}
