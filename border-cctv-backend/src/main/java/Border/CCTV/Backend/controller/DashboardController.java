package Border.CCTV.Backend.controller;
import Border.CCTV.Backend.repository.*;
import org.springframework.web.bind.annotation.*;
import java.util.Map;
@RestController @RequestMapping("/api/dashboard")
public class DashboardController {
 private final CameraRepository cameras; private final AlertRepository alerts; private final IncidentRepository incidents;
 public DashboardController(CameraRepository c,AlertRepository a,IncidentRepository i){cameras=c;alerts=a;incidents=i;}
 @GetMapping public Map<String,Long> summary(){return Map.of("totalCameras",cameras.count(),"onlineCameras",cameras.countByStatusIgnoreCase("online"),"activeAlerts",alerts.countByStatusNotIgnoreCase("Resolved"),"totalIncidents",incidents.count());}
}
