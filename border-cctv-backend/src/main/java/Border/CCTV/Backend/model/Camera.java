package Border.CCTV.Backend.model;

import jakarta.persistence.*;

@Entity
@Table(name = "cameras")
public class Camera {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY) private Long id;
    @Column(name = "camera_id", unique = true, nullable = false) private String cameraId;
    @Column(name = "camera_name", nullable = false) private String cameraName;
    private String location;
    private String status = "online";
    @Column(name = "stream_url") private String streamUrl;
    public Camera() {}
    public Camera(String cameraId, String cameraName, String location, String status, String streamUrl) { this.cameraId=cameraId; this.cameraName=cameraName; this.location=location; this.status=status; this.streamUrl=streamUrl; }
    public Long getId(){return id;} public String getCameraId(){return cameraId;} public void setCameraId(String v){cameraId=v;} public String getCameraName(){return cameraName;} public void setCameraName(String v){cameraName=v;} public String getLocation(){return location;} public void setLocation(String v){location=v;} public String getStatus(){return status;} public void setStatus(String v){status=v;} public String getStreamUrl(){return streamUrl;} public void setStreamUrl(String v){streamUrl=v;}
}
