package Border.CCTV.Backend.model;

import jakarta.persistence.*;
import java.time.LocalDateTime;

@Entity @Table(name="alerts")
public class Alert {
    @Id @GeneratedValue(strategy=GenerationType.IDENTITY) private Long id;
    @Column(name="camera_id") private String cameraId;
    @Column(name="alert_type") private String alertType;
    private String severity;
    private String message;
    private String status="New";
    @Column(name="created_at") private LocalDateTime createdAt;
    @PrePersist void created(){if(createdAt==null) createdAt=LocalDateTime.now();}
    public Alert(){} public Alert(String c,String t,String s,String m,String st){cameraId=c;alertType=t;severity=s;message=m;status=st;}
    public Long getId(){return id;} public String getCameraId(){return cameraId;} public void setCameraId(String v){cameraId=v;} public String getAlertType(){return alertType;} public void setAlertType(String v){alertType=v;} public String getSeverity(){return severity;} public void setSeverity(String v){severity=v;} public String getMessage(){return message;} public void setMessage(String v){message=v;} public String getStatus(){return status;} public void setStatus(String v){status=v;} public LocalDateTime getCreatedAt(){return createdAt;}
}
