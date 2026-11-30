package Border.CCTV.Backend.repository;
import Border.CCTV.Backend.model.Camera;
import org.springframework.data.jpa.repository.JpaRepository;
public interface CameraRepository extends JpaRepository<Camera,Long>{ long countByStatusIgnoreCase(String status); boolean existsByCameraId(String cameraId); }
