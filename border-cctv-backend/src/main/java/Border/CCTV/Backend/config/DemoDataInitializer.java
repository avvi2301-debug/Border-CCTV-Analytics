package Border.CCTV.Backend.config;
import Border.CCTV.Backend.model.*;
import Border.CCTV.Backend.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.*;

@Configuration
public class DemoDataInitializer {
 @Bean CommandLineRunner seed(CameraRepository cameras, AlertRepository alerts, IncidentRepository incidents){return args->{
  if(cameras.count()==0){
   cameras.save(new Camera("CAM-01","North Fence Post 04","Sector 1 - North Perimeter","online","rtsp://10.24.101.12:554/ch0/main"));
   cameras.save(new Camera("CAM-02","River Delta Waterway","Sector 2 - River Delta","online","rtsp://10.24.102.05:554/flir/ir0"));
   cameras.save(new Camera("CAM-03","Checkpoint Bravo Lane 1","Sector 3 - Checkpoint Bravo","online","rtsp://10.24.103.18:554/anpr/feed"));
   cameras.save(new Camera("CAM-04","East Valley Ridge PTZ","Sector 4 - East Valley Ridge","online","rtsp://10.24.104.22:554/ptz/live"));
   cameras.save(new Camera("CAM-05","Buffer Zone Fence 09","Sector 1 - North Perimeter","online","rtsp://10.24.101.44:554/fence/cam9"));
   cameras.save(new Camera("CAM-06","Forward Drone Relay Alpha","Sector 2 - River Delta","online","rtsp://10.24.106.01:554/drone/air"));
   cameras.save(new Camera("CAM-07","Sector 3 Perimeter Gate","Sector 3 - Checkpoint Bravo","degraded","rtsp://10.24.103.02:554/gate/h265"));
   cameras.save(new Camera("CAM-08","Ridge Outpost Solar Cam","Sector 4 - East Valley Ridge","offline","rtsp://10.24.104.99:554/solar/live")); }
  if(alerts.count()==0){alerts.save(new Alert("CAM-05","Perimeter Wire Cut & Tampering","Critical","Strain sensor vibration confirmed.","New"));alerts.save(new Alert("CAM-02","Waterborne Infiltration Attempt","Critical","Thermal target near river crossing.","Investigating"));alerts.save(new Alert("CAM-04","Sustained Loitering","High","Target stationary near zero line.","Investigating"));}
  if(incidents.count()==0){incidents.save(new Incident("CAM-02","River Delta Waterway Breach Attempt","QRT dispatched following a thermal detection.","Critical","QRT Dispatched"));incidents.save(new Incident("CAM-05","North Fence Physical Tamper","Fence vibration and visual confirmation.","Critical","Investigating"));}
 };}
}
