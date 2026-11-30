package Border.CCTV.Backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity @Table(name="incidents")
public class Incident {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="camera_id") private String cameraId;
    @Column(name="incident_type") private String incidentType;
    private String description; private String severity; private String status="Open";
    @Column(name="created_at") private LocalDateTime createdAt;
    @PrePersist void created(){if(createdAt==null) createdAt=LocalDateTime.now();}
    public Incident(){} public Incident(String c,String t,String d,String s,String st){cameraId=c;incidentType=t;description=d;severity=s;status=st;}
    public Long getId(){return id;} public String getCameraId(){return cameraId;} public void setCameraId(String v){cameraId=v;} public String getIncidentType(){return incidentType;} public void setIncidentType(String v){incidentType=v;} public String getDescription(){return description;} public void setDescription(String v){description=v;} public String getSeverity(){return severity;} public void setSeverity(String v){severity=v;} public String getStatus(){return status;} public void setStatus(String v){status=v;} public LocalDateTime getCreatedAt(){return createdAt;}
}
