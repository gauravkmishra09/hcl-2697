import com.abes.calc;
import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

public class calcTest {

    @Test
    public void sumTest() {
        calc obj = new calc();
        int result = obj.sum(12, 15);
        assertEquals(27, result);
    }
}