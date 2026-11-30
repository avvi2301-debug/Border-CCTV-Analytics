package Border.CCTV.Backend.controller;
import Border.CCTV.Backend.model.Camera;
import Border.CCTV.Backend.repository.CameraRepository;
import org.springframework.http.*;
import org.springframework.web.bind.annotation.*;
import java.util.*;

@RestController @RequestMapping("/api/cameras")
public class CameraController {
  private final CameraRepository repo;
  public CameraController(CameraRepository repo){this.repo=repo;}
  @GetMapping public List<Camera> all(){return repo.findAll();}
  @PostMapping public ResponseEntity<?> create(@RequestBody Camera camera){
    if(camera.getCameraId()==null || camera.getCameraId().isBlank() || camera.getCameraName()==null || camera.getCameraName().isBlank()) return ResponseEntity.badRequest().body(Map.of("message","Camera ID and name are required"));
    if(repo.existsByCameraId(camera.getCameraId())) return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("message","Camera ID already exists"));
    if(camera.getStatus()==null || camera.getStatus().isBlank()) camera.setStatus("online");
    return ResponseEntity.status(HttpStatus.CREATED).body(repo.save(camera));
  }
  @PutMapping("/{id}") public ResponseEntity<?> update(@PathVariable Long id,@RequestBody Camera input){return repo.findById(id).map(c->{c.setCameraName(input.getCameraName());c.setLocation(input.getLocation());c.setStatus(input.getStatus());c.setStreamUrl(input.getStreamUrl());return ResponseEntity.ok(repo.save(c));}).orElseGet(()->ResponseEntity.notFound().build());}
  @DeleteMapping("/{id}") public ResponseEntity<Void> delete(@PathVariable Long id){if(!repo.existsById(id))return ResponseEntity.notFound().build();repo.deleteById(id);return ResponseEntity.noContent().build();}
}
