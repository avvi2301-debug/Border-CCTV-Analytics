package Border.CCTV.Backend;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    @GetMapping("/api/health")
    public String home() {
        return "Border CCTV Backend is Running Successfully!";
    }
}
